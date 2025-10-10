# Routes for the BFCM preparation website

get '/' do
  erb :index
end

get '/health' do
  content_type :json
  json(status: 'ok', time: Time.now.utc.iso8601)
end

