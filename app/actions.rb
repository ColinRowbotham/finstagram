# Routes for Ivys Dance Studio

get '/' do
  erb :index
end

# Simple health check
get '/health' do
  content_type :text
  "ok"
end

# Avoid noisy favicon 404s
get '/favicon.ico' do
  status 204
end

not_found do
  status 404
  erb :index
end
