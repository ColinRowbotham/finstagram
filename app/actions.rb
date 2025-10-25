require 'json'

helpers do
  def h(text)
    Rack::Utils.escape_html(text)
  end
end

get '/' do
  @recent_inbound = EmailMessage.where(direction: 0).order(created_at: :desc).limit(20)
  @recent_outbound = EmailMessage.where(direction: 1).order(created_at: :desc).limit(20)
  erb :index
end

# Rules CRUD
get '/rules' do
  @rules = AutoResponseRule.order(created_at: :desc)
  erb :'rules/index'
end

get '/rules/new' do
  @rule = AutoResponseRule.new
  erb :'rules/new'
end

post '/rules' do
  @rule = AutoResponseRule.new(params.slice('name','match_type','match_value','response_subject','response_body','enabled'))
  @rule.enabled = params['enabled'] == 'on' if params.key?('enabled')
  if @rule.save
    redirect '/rules'
  else
    status 422
    erb :'rules/new'
  end
end

get '/rules/:id/edit' do
  @rule = AutoResponseRule.find(params[:id])
  erb :'rules/edit'
end

post '/rules/:id' do
  @rule = AutoResponseRule.find(params[:id])
  attrs = params.slice('name','match_type','match_value','response_subject','response_body','enabled')
  attrs['enabled'] = params['enabled'] == 'on'
  if @rule.update(attrs)
    redirect '/rules'
  else
    status 422
    erb :'rules/edit'
  end
end

post '/rules/:id/delete' do
  AutoResponseRule.find(params[:id]).destroy
  redirect '/rules'
end

# Inbound email webhook (generic JSON)
post '/hooks/inbound' do
  request.body.rewind
  data = request.body.read
  payload = JSON.parse(data) rescue {}

  subject = payload['subject'] || params['subject']
  from = payload['from'] || params['from']
  to = payload['to'] || params['to']
  body = payload['text'] || payload['body'] || params['text'] || params['body']

  halt 400, 'Missing fields' unless from && to && subject

  email = EmailMessage.create!(
    direction: :inbound,
    subject: subject,
    body: body,
    from_address: from,
    to_address: to,
    raw_payload: data.presence || params.to_json
  )

  AutoResponder.new.process_incoming(email)

  status 202
  content_type :json
  { status: 'accepted' }.to_json
end
