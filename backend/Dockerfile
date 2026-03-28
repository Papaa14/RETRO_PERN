FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["sh", "-c", "npx sequelize-cli db:migrate && npx nodemon index.js"]
