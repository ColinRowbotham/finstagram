class CreateBfcmPreps < ActiveRecord::Migration
  def change
    create_table :bfcm_preps do |t|
      t.string  :merchant_name, null: false
      t.string  :email,         null: false
      t.string  :store_url

      t.integer :traffic_baseline_per_day
      t.decimal :expected_traffic_multiplier, precision: 5, scale: 2
      t.decimal :conversion_rate,              precision: 5, scale: 4

      t.integer :inventory_on_hand
      t.integer :fulfillment_capacity_per_day
      t.decimal :avg_order_value,              precision: 10, scale: 2

      t.string  :discount_strategy
      t.date    :start_date
      t.date    :end_date

      t.text    :marketing_channels
      t.text    :risk_notes

      t.timestamps
    end

    add_index :bfcm_preps, :email
    add_index :bfcm_preps, :start_date
  end
end
