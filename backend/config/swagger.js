
import swaggerJsdoc from "swagger-jsdoc";

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Urban Cafe API",
      version: "1.0.0",
      description: "API documentation for Urban Cafe",
    },
    servers: [
      {
        url: "http://localhost:5000",
      },
    ],
    components: {
      securitySchemes: {
        adminCookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "admin_token",
          description: "HttpOnly authentication cookie set by the admin login endpoint",
        },
      },
    },
  },
  apis: ["./routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

export default swaggerSpec;
