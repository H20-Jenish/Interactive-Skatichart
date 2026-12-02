# v1.0.0 - Initial release
# Use the official Nginx image
FROM nginx:alpine

# Remove default Nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/

# Copy static frontend files to Nginx serve directory
COPY public/ /usr/share/nginx/html/

# Expose standard HTTP port
EXPOSE 80