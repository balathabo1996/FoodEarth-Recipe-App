# FoodEarth 🌍🍲

**FoodEarth** is a full-stack web application designed for food enthusiasts to discover, share, and organize their favorite world recipes. It features a robust recipe management system, user authentication, and a weekly meal planner.

## 🚀 Features

- **User Authentication:** Secure Sign Up, Login, and Logout functionality using JWT (JSON Web Tokens) stored in HTTP-only cookies.
- **Recipe Management:** Users can Create, Read, Update, and Delete (CRUD) recipes.
- **Search & Filter:** Find recipes by name or filter by country of origin.
- **Meal Planner:** A dedicated tool to organize weekly meals (Breakfast, Lunch, Dinner) for Monday to Sunday.
- **Reviews & Ratings:** Users can rate recipes and leave comments.
- **Favorites:** Save recipes to a personal favorites list for quick access.
- **Responsive UI:** Built with Handlebars templates and custom CSS/Bootstrap for a seamless experience on all devices.
- **Admin Panel:** Special privileges for admin users to manage user accounts.

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB (via Mongoose ODM) on MongoDB Atlas
- **Templating Engine:** Handlebars (`hbs`)
- **Authentication:** `jsonwebtoken`, `bcryptjs`, `cookie-parser`
- **Validation:** `express-validator`
- **Deployment:** Vercel (Serverless)

## ⚙️ Installation & Setup

Follow these steps to run the project locally:

1.  **Clone the Repository**

    ```bash
    git clone https://github.com/balathabo1996/FoodEarth-Recipe-App.git
    cd FoodEarth
    ```

2.  **Install Dependencies**

    ```bash
    npm install
    ```

3.  **Configure Environment Variables**
    Create a `.env` file in the root directory and add the following keys:

    ```env
    PORT=8000
    MONGO_URI=mongodb+srv://<your-username>:<your-password>@cluster0.example.mongodb.net
    MONGO_DB=FoodEarthDB
    MONGO_COLLECTION=Recipes
    NODE_ENV=development
    JWT_SECRET=your_super_secret_key_here
    ```

4.  **Start the Server**
    ```bash
    npm start
    ```
    The application will run at `http://localhost:8000`.

## 📂 Project Structure

```text
FoodEarth/
├── config/             # Configuration files
├── controllers/        # Route logic (MVC)
├── middleware/         # Auth & Error handling middleware
├── models/             # Mongoose Schemas (User, Recipe, Review)
├── public/             # Static files (CSS, JS, Images)
├── routes/             # API & View routes
├── views/              # Handlebars templates
│   ├── layouts/        # Main HTML layout
│   ├── partials/       # Reusable components (Navbar, Footer)
│   └── ...             # Page templates
├── .env                # Environment variables (GitIgnored)
└── server.js           # App entry point
```

## 🔌 API Endpoints

### 1. Authentication

| Method | Endpoint              | Description         | Body Parameters                                |
| :----- | :-------------------- | :------------------ | :--------------------------------------------- |
| `POST` | `/api/users/register` | Register a new user | `name`, `email`, `password`, `confirmPassword` |
| `POST` | `/api/users/login`    | Login user          | `email`, `password`                            |
| `GET`  | `/api/users/logout`   | Logout user         | None                                           |

### 2. User Profile

| Method | Endpoint                       | Description              | Body Parameters                                        |
| :----- | :----------------------------- | :----------------------- | :----------------------------------------------------- |
| `GET`  | `/user/profile`                | Get user profile details | None                                                   |
| `POST` | `/user/profile/name`           | Update user name         | `name`                                                 |
| `POST` | `/user/profile/email`          | Update user email        | `email`                                                |
| `POST` | `/user/profile/password`       | Update password          | `currentPassword`, `newPassword`, `confirmNewPassword` |
| `GET`  | `/user/favorites`              | Get favorite recipes     | None                                                   |
| `POST` | `/user/favorites/:recipeId`    | Toggle favorite status   | None                                                   |
| `GET`  | `/user/planner`                | Get meal plan            | None                                                   |
| `POST` | `/user/planner`                | Add recipe to meal plan  | `day`, `mealType`, `recipeId`                          |
| `POST` | `/user/planner/remove/:itemId` | Remove item from plan    | None                                                   |

### 3. Recipes

| Method | Endpoint                   | Description             | Body Parameters                                                                                  |
| :----- | :------------------------- | :---------------------- | :----------------------------------------------------------------------------------------------- |
| `GET`  | `/recipes/list`            | List all recipes        | None                                                                                             |
| `GET`  | `/recipes/search`          | Get search page         | None                                                                                             |
| `POST` | `/recipes/search`          | Search recipes          | `name`, `isVegetarian` (optional)                                                                |
| `GET`  | `/recipes/origins`         | Get list of countries   | None                                                                                             |
| `GET`  | `/recipes/origin/:country` | List recipes by country | None                                                                                             |
| `POST` | `/api/recipes/create`      | Create new recipe       | `recipeId`, `title`, `ingredients`, `instructions`, `originCountry`, `prepTimeMinutes`, `rating` |
| `GET`  | `/recipes/view/:id`        | View recipe details     | None                                                                                             |
| `POST` | `/recipes/edit/:id`        | Update recipe           | `title`, etc.                                                                                    |
| `POST` | `/recipes/delete/:id`      | Delete recipe           | None                                                                                             |

### 4. Reviews

| Method | Endpoint             | Description  | Body Parameters     |
| :----- | :------------------- | :----------- | :------------------ |
| `POST` | `/reviews/:recipeId` | Add a review | `rating`, `comment` |

### 5. Admin

| Method | Endpoint                  | Description          | Body Parameters                     |
| :----- | :------------------------ | :------------------- | :---------------------------------- |
| `GET`  | `/admin/users`            | List all users       | None                                |
| `GET`  | `/admin/users/create`     | Get create user page | None                                |
| `POST` | `/admin/users/create`     | Create user (Admin)  | `name`, `email`, `password`, `role` |
| `POST` | `/admin/users/edit/:id`   | Update user (Admin)  | `name`, `email`, `role`             |
| `POST` | `/admin/users/delete/:id` | Delete user          | None                                |
