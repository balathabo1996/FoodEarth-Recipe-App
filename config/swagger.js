// Suppress url.parse deprecation warning caused by json-schema-ref-parser within swagger-jsdoc
const originalEmit = process.emit;
process.emit = function (name, data, ...args) {
    if (name === 'warning' && typeof data === 'object' && data.name === 'DeprecationWarning' && data.message.includes('url.parse')) {
        return false;
    }
    return originalEmit.apply(process, arguments);
};

const swaggerJsDoc = require('swagger-jsdoc');

const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'FoodEarth API',
            version: '1.0.0',
            description: `
**Welcome to the FoodEarth API!**

This API provides a complete backend for the FoodEarth Recipe Application, allowing users to share, discover, and organize recipes.

### 🔑 Authentication
The system uses **Cookie-based JWT Authentication**.
1.  **Register** or **Login** to receive a secure HTTP-only cookie.
2.  This cookie is automatically sent with subsequent requests.
3.  **Note for API Tools (Postman/Swagger)**: Ensure cookies are enabled/stored after login.

### 📡 Content Negotiation
This API is **Hybrid (SSR + JSON)**.
- **Browsers**: Receive standard **HTML** pages by default.
- **API Clients**: MUST send the header **Accept: application/json** to receive **JSON** data.

### 👥 User Roles
- **Guest**: Can view and search recipes.
- **User**: Can create recipes, write reviews, manage favorites, and use the meal planner.
- **Admin**: Has full control to manage all users and recipes.
            `,
            contact: {
                name: 'FoodEarth Developer',
            },
        },
        tags: [
            { name: 'Auth', description: 'Authentication Endpoints' },
            { name: 'Recipes', description: 'Recipe Management' },
            { name: 'Users', description: 'User Profile & Management' },
            { name: 'Admin', description: 'Administrative Actions' }
        ],
        servers: [
            {
                url: 'http://localhost:8000',
                description: 'Local Development Server',
            },
        ],
        securitySchemes: {
            cookieAuth: {
                type: 'apiKey',
                in: 'cookie',
                name: 'token'
            },
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT'
            }
        }
    },
    // Files containing annotations
    apis: ['./routes/*.js'],
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);

module.exports = swaggerDocs;
