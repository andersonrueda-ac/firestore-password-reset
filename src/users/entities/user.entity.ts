import { Collection } from 'fireorm';
import { ApiProperty } from '@nestjs/swagger';

@Collection('users')
export class User {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userType: string;

  @ApiProperty({ default: true })
  activate: boolean = true;

  @ApiProperty()
  email: string;

  @ApiProperty()
  password: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  documentType: string;

  @ApiProperty()
  idNumber: string;

  constructor(partial: Partial<User> = {}) {
    Object.assign(this, partial);
  }
}
