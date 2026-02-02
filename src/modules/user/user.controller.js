import { UserService } from "./user.service.js";
import { ApiResponse } from "../../common/response/apiResponse.js";
import { AppError } from "../../common/errors/AppError.js";
export class UserController {
    userService;
    constructor() {
        this.userService = new UserService();
    }
    create = async (req, res, next) => {
        try {
            const user = await this.userService.createUser(req.body);
            ApiResponse.success(res, "User created successfully", user, 201);
        }
        catch (error) {
            next(error);
        }
    };
    getOne = async (req, res, next) => {
        try {
            const { id } = req.params;
            if (!id)
                throw new AppError("ID is required", 400);
            const user = await this.userService.getUser(id);
            ApiResponse.success(res, "User fetched successfully", user);
        }
        catch (error) {
            next(error);
        }
    };
    getAll = async (req, res, next) => {
        try {
            const users = await this.userService.getAllUsers();
            ApiResponse.success(res, "Users fetched successfully", users);
        }
        catch (error) {
            next(error);
        }
    };
}
