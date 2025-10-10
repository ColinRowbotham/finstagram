# Routes for BFCM Prep
helpers do
  def number_with_delimiter(value, precision = 0)
    return nil if value.nil?
    rounded = precision > 0 ? sprintf("%.#{precision}f", value.to_f) : value.to_i.to_s
    parts = rounded.to_s.split('.')
    parts[0].gsub!(/\B(?=(\d{3})+(?!\d))/, ',')
    parts.join('.')
  end

  def number_to_currency(value)
    return nil if value.nil?
    "$" + number_with_delimiter(value.to_f, 2)
  end
end

get '/' do
  redirect '/preps/new'
end

get '/preps' do
  @preps = BfcmPrep.order(created_at: :desc).limit(50)
  erb :'preps/index'
end

get '/preps/new' do
  @prep = BfcmPrep.new
  erb :'preps/new'
end

post '/preps' do
  @prep = BfcmPrep.new(
    merchant_name: params['merchant_name'],
    email: params['email'],
    store_url: params['store_url'],
    traffic_baseline_per_day: params['traffic_baseline_per_day'],
    expected_traffic_multiplier: params['expected_traffic_multiplier'],
    conversion_rate: params['conversion_rate'],
    inventory_on_hand: params['inventory_on_hand'],
    fulfillment_capacity_per_day: params['fulfillment_capacity_per_day'],
    avg_order_value: params['avg_order_value'],
    discount_strategy: params['discount_strategy'],
    start_date: params['start_date'],
    end_date: params['end_date'],
    marketing_channels: params['marketing_channels'],
    risk_notes: params['risk_notes']
  )

  if @prep.save
    redirect "/preps/#{@prep.id}"
  else
    status 422
    erb :'preps/new'
  end
end

get '/preps/:id' do
  @prep = BfcmPrep.find(params[:id])
  @warnings = []
  if @prep.fulfillment_capacity_sufficient? == false
    @warnings << 'Fulfillment capacity per day appears to be below expected daily orders.'
  end
  if @prep.inventory_days_of_cover && @prep.sale_duration_days && @prep.inventory_days_of_cover < @prep.sale_duration_days
    @warnings << 'Inventory days of cover may be insufficient for the full sale period.'
  end
  erb :'preps/show'
end

get '/preps/:id.json' do
  content_type :json
  prep = BfcmPrep.find(params[:id])
  body = prep.attributes.merge(metrics: prep.metrics_hash)
  body.to_json
end
