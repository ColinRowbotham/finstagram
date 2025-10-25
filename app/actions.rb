
get '/' do
  erb :index
end

post '/email/respond' do
  require APP_ROOT.join('app', 'services', 'email_responder')
  responder = EmailResponder.new
  responder.poll_and_respond
  status 200
  content_type :json
  { status: 'ok' }.to_json
end