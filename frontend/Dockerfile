# ---- Builder Stage ----
FROM node:18-alpine AS builder

WORKDIR /app

ARG VITE_API_URL=http://localhost:8000
ENV VITE_API_URL=${VITE_API_URL}

# Copy package metadata and install dependencies
COPY package.json ./
RUN npm install

# Copy the rest of the application and build it
COPY . .
RUN npm run build

# ---- Final Stage ----
FROM nginx:stable-alpine

# Configure nginx for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy the built static files from the builder stage to the Nginx html directory
COPY --from=builder /app/build /usr/share/nginx/html

# Expose the port Nginx serves on
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
