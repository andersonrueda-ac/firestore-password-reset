import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { UsersService } from './users.service';
import { ApiTags, ApiResponse, ApiParam } from '@nestjs/swagger';

class UpdatePasswordDto {
    email: string;
    newPassword: string;
}

@ApiTags('users')
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }
    @Get()
    @ApiResponse({ status: 200, description: 'Returns all users' })
    async findAll() {
        const users = await this.usersService.findAll();
        return users;
    }

    @Get(':id')
    @ApiParam({ name: 'id', description: 'Firebase User UID' })
    @ApiResponse({ status: 200, description: 'Returns the user with the specified ID' })
    @ApiResponse({ status: 404, description: 'User not found' })
    async findOne(@Param('id') id: string) {
        const user = await this.usersService.findById(id);
        if (!user) {
            throw new Error('User not found');
        }
        return user;
    }
    @Patch('update-password')
    async updatePassword(@Body() body: UpdatePasswordDto) {
        const { email, newPassword } = body;
        const updatedUser = await this.usersService.updatePassword(email, newPassword);
        return { message: 'Contraseña actualizada correctamente', userId: updatedUser.id };
    }
}
