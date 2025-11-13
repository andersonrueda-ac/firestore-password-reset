import { Injectable, NotFoundException } from '@nestjs/common';
import { getRepository } from 'fireorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import * as admin from 'firebase-admin';

@Injectable()
export class UsersService {
  private userRepository = getRepository(User);

  async findByEmail(email: string): Promise<User | null> {
    const users = await this.userRepository.whereEqualTo('email', email).find();
    return users.length ? users[0] : null;
  }

  async findAll(): Promise<User[]> {
    try {
      const snapshot = await admin.firestore().collection('users').get();
      return snapshot.docs.map(doc => {
        const data = doc.data();
        return new User({
          id: doc.id,
          ...data,
          // Ensure all required fields have default values if not present
          email: data.email || '',
          name: data.name || '',
          lastName: data.lastName || '',
          documentType: data.documentType || '',
          idNumber: data.idNumber || '',
          userType: data.userType || 'user',
          activate: data.activate !== undefined ? data.activate : true
        });
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      throw new Error('Failed to fetch users');
    }
  }

  async updatePassword(email: string, newPassword: string): Promise<User> {
    const user = await this.findByEmail(email);
    if (!user) {
      throw new NotFoundException(`No se encontró un usuario con el correo ${email}`);
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await this.userRepository.update(user);

    return user;
  }

  /**
   * Find a user by their Firebase UID using Firestore Admin SDK
   * @param uid The Firebase UID of the user to find
   * @returns The user document if found, null otherwise
   */
  async findById(uid: string): Promise<User | null> {
    try {
      const userRecord = await admin.auth().getUser(uid);
      if (!userRecord) {
        return null;
      }

      // Get the user document from Firestore
      const userDoc = await admin.firestore().collection('users').doc(uid).get();
      
      if (!userDoc.exists) {
        return null;
      }

      // Combine auth and firestore data
      const userData = userDoc.data();
      return new User({
        id: userRecord.uid,
        email: userRecord.email,
        name: userRecord.displayName || userData?.name || '',
        ...userData
      });
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        return null;
      }
      throw error;
    }
  }
}
