class BfcmPrep < ActiveRecord::Base
  validates :merchant_name, presence: true
  validates :email, presence: true

  validates :traffic_baseline_per_day, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true
  validates :expected_traffic_multiplier, numericality: { greater_than: 0 }, allow_nil: true
  validates :conversion_rate, numericality: { greater_than_or_equal_to: 0, less_than_or_equal_to: 1 }, allow_nil: true
  validates :inventory_on_hand, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true
  validates :fulfillment_capacity_per_day, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true
  validates :avg_order_value, numericality: { greater_than_or_equal_to: 0 }, allow_nil: true

  validate :end_date_not_before_start_date

  def marketing_channels_array
    return [] if marketing_channels.nil?
    marketing_channels.to_s.split(',').map { |s| s.strip }.reject(&:blank?)
  end

  def sale_duration_days
    return nil unless start_date && end_date
    (end_date - start_date).to_i + 1
  end

  def expected_daily_traffic
    return nil if traffic_baseline_per_day.blank? || expected_traffic_multiplier.blank?
    traffic_baseline_per_day.to_i * expected_traffic_multiplier.to_f
  end

  def expected_daily_orders
    return nil if expected_daily_traffic.nil? || conversion_rate.blank?
    expected_daily_traffic.to_f * conversion_rate.to_f
  end

  def expected_daily_revenue
    return nil if expected_daily_orders.nil? || avg_order_value.blank?
    expected_daily_orders.to_f * avg_order_value.to_f
  end

  def inventory_days_of_cover
    return nil if inventory_on_hand.blank?
    orders = expected_daily_orders.to_f
    return nil if orders <= 0
    inventory_on_hand.to_f / orders
  end

  def fulfillment_capacity_sufficient?
    return nil if fulfillment_capacity_per_day.blank? || expected_daily_orders.nil?
    fulfillment_capacity_per_day.to_f >= expected_daily_orders.to_f
  end

  def total_expected_orders
    return nil if expected_daily_orders.nil? || sale_duration_days.nil?
    expected_daily_orders.to_f * sale_duration_days
  end

  def total_expected_revenue
    return nil if expected_daily_revenue.nil? || sale_duration_days.nil?
    expected_daily_revenue.to_f * sale_duration_days
  end

  def metrics_hash
    {
      expected_daily_traffic: expected_daily_traffic,
      expected_daily_orders: expected_daily_orders,
      expected_daily_revenue: expected_daily_revenue,
      inventory_days_of_cover: inventory_days_of_cover,
      fulfillment_capacity_sufficient: fulfillment_capacity_sufficient?,
      sale_duration_days: sale_duration_days,
      total_expected_orders: total_expected_orders,
      total_expected_revenue: total_expected_revenue
    }
  end

  private

  def end_date_not_before_start_date
    return if start_date.blank? || end_date.blank?
    errors.add(:end_date, 'cannot be before start date') if end_date < start_date
  end
end
