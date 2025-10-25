class CreateEmailResponses < ActiveRecord::Migration
  def change
    create_table :email_responses do |t|
      t.string :message_uid, null: false
      t.string :from_address, null: false
      t.string :to_address, null: false
      t.string :subject, null: false
      t.datetime :responded_at
      t.timestamps
    end

    add_index :email_responses, :message_uid, unique: true
  end
end
