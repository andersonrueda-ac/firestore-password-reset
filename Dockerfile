# # Use an official Node.js runtime as a parent image
# FROM node:22-alpine AS build

# # Set the working directory inside the container
# WORKDIR /app

# # Copy package.json and package-lock.json to the working directory
# COPY package*.json ./

# # Install Angular CLI globally (optional but can be helpful) and install project dependencies
# RUN npm install -g @angular/cli@20.3.8
# RUN npm install  --legacy-peer-deps

# # Copy the entire application to the container
# COPY . .

# # Argumento para definir el entorno: dev, qa o prod
# ARG ENV=prod

# # Build the Angular application for production
# # Construir la aplicación Angular según el entorno
# RUN if [ "$ENV" = "prod" ]; then \
#       npm run build -- --configuration=production; \
#     elif [ "$ENV" = "qa" ]; then \
# https://api-password-recovery-reclutador-989038948868.us-east1.run.app/      npm run build -- --configuration=qa; \
#     elif [ "$ENV" = "pre-qa" ]; then \
#       npm run build -- --configuration=pre-qa; \
#     else \
#       npm run build -- --configuration=development; \
#     fi

# # Use an official Nginx runtime as a parent image
# FROM nginx:alpine AS ngi

# # Copy the built Angular app to the default Nginx web server location
# COPY --from=build app/dist/client-firestore-password-reset/browser /usr/share/nginx/html
# COPY /nginx.conf  /etc/nginx/conf.d/default.conf
# # Expose port 8080
# EXPOSE 8080


FROM node:lts-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM node:lts-alpine

WORKDIR /app/client-firestore-password-reset

COPY --from=builder /app/dist/client-firestore-password-reset/browser /app/client-firestore-password-reset/dist
COPY server.js /app/client-firestore-password-reset/
COPY package*.json /app/client-firestore-password-reset/
RUN npm install --production

EXPOSE 3000

CMD ["node", "server.js"]
