# syntax=docker/dockerfile:1
FROM ruby:3.2-alpine

# Install build deps for native gems if needed in future
RUN apk add --no-cache build-base

WORKDIR /app

COPY Gemfile Gemfile.lock* ./
RUN bundle install --without development test

COPY . .

ENV RACK_ENV=production PORT=3000
EXPOSE 3000
CMD ["bundle", "exec", "rackup", "--host", "0.0.0.0", "--port", "3000"]
