class CreateEmailTables < ActiveRecord::Migration
  def change
    create_table :email_messages do |t|
      t.integer :direction, null: false, default: 0 # 0=inbound, 1=outbound
      t.string :subject, null: false
      t.text :body
      t.string :from_address, null: false
      t.string :to_address, null: false
      t.text :raw_payload # serialized JSON string for provider payload
      t.timestamps
    end

    add_index :email_messages, :direction
    add_index :email_messages, :created_at

    create_table :auto_response_rules do |t|
      t.string :name, null: false
      t.string :match_type, null: false # subject_contains, body_contains, from_equals, to_equals
      t.string :match_value, null: false
      t.string :response_subject, null: false
      t.text :response_body, null: false
      t.boolean :enabled, null: false, default: true
      t.timestamps
    end

    add_index :auto_response_rules, :enabled
    add_index :auto_response_rules, :match_type
  end
end
