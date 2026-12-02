# Start from a small image that already has nginx installed
FROM nginx:alpine

# Replace nginx's default settings with ours
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Put our web page where nginx serves files from
COPY index.html /usr/share/nginx/html/index.html

EXPOSE 80