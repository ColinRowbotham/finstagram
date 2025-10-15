helpers do
  def nav_class(path)
    request.path_info == path ? "active" : nil
  end

  def h(text)
    Rack::Utils.escape_html(text.to_s)
  end
end

get '/' do
  @page_title = "Home"
  erb :index
end

get '/classes' do
  @page_title = "Classes"
  erb :classes
end

get '/schedule' do
  @page_title = "Schedule"
  erb :schedule
end

get '/instructors' do
  @page_title = "Instructors"
  erb :instructors
end

get '/gallery' do
  @page_title = "Gallery"
  erb :gallery
end

get '/contact' do
  @page_title = "Contact"
  @errors = []
  erb :contact
end

post '/contact' do
  @page_title = "Contact"
  @errors = []

  name = params[:name].to_s.strip
  email = params[:email].to_s.strip
  phone = params[:phone].to_s.strip
  message = params[:message].to_s.strip

  @errors << "Name is required" if name.empty?
  @errors << "Email is required" if email.empty?
  @errors << "Message is required" if message.empty?

  if @errors.any?
    @prefill = { name: name, email: email, phone: phone, message: message }
    status 422
    return erb :contact
  end

  @page_title = "Thank You"
  @submitted = { name: name, email: email, phone: phone, message: message }
  erb :thank_you
end

not_found do
  @page_title = "Page Not Found"
  status 404
  erb :index
end
