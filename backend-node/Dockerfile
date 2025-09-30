# -------- Stage 1: Build --------
FROM node:18 AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# -------- Stage 2: Production --------
FROM node:18-alpine

WORKDIR /app

COPY --from=build /app .

# Expose the port your app uses (change this as needed)
EXPOSE 5000

# Directly run the app (without npm)
CMD ["node", "server.js"]

