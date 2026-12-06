const path = require('path');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Token = require('../models/Token');
const Calendar = require('../models/Calendar');
const Event = require('../models/Event');
const { isLoginValid, isEmailValid, isPasswordValid, isCountryCodeValid } = require('../utils/validator');
const { deleteFile } = require('../utils/fileHandling');

class UserController {
  async searchUsers(req, res) {
    try {
      const { email } = req.query;
      if (!email) {
        return res.status(400).json({
          message: 'Search query (email) is required.'
        });
      }

      const users = await User.find({
        email: { $regex: email, $options: 'i' },
        _id: { $ne: req.user.id }
      }).select('login email avatarPath').limit(10);

      res.status(200).json({
        users: users
      });
    } catch (error) {
      console.error('[UserController.getUserByEmail]:', error.message);
      res.status(500).json({
        message: 'Internal server error.'
      });
    }
  }

  async getUserById(req, res) {
    try {
      const { user_id } = req.params;

      const user = await User.findById(user_id, 'login email avatarPath country');
      if (!user) {
        return res.status(404).json({
          message: 'User not found.'
        });
      }

      res.status(200).json({
        user: {
          id: user._id,
          login: user.login,
          email: user.email,
          avatarPath: user.avatarPath,
          country: user.country
        }
      });
    } catch (error) {
      console.error('[UserController.getUserById]:', error.message);
      res.status(500).json({
        message: 'Internal server error.'
      });
    }
  }

  async uploadAvatar(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: 'No file uploaded.'
        });
      }

      const avatarFilename = `avatars/${req.file.filename}`;

      const user = await User.findById(req.user.id);
      if (!user) {
        await deleteFile(req.file.path);
        return res.status(404).json({
          message: 'User not found.'
        });
      }

      if (user.avatarPath && user.avatarPath !== 'avatars/default.png') {
        const oldAvatar = path.join(__dirname, '..', '..', 'uploads', user.avatarPath);
        await deleteFile(oldAvatar);
      }

      user.avatarPath = avatarFilename;

      await user.save();

      res.status(200).json({
        message: 'Avatar uploaded successfully.',
        avatarPath: avatarFilename
      });
    } catch (error) {
      if (req.file) {
        await deleteFile(req.file.path);
      }
      console.error('[UserController.uploadAvatar]:', error.message);
      res.status(500).json({
        message: 'Internal server error.'
      });
    }
  }

  async updateUser(req, res) {
    try {
      const { login, email, country } = req.body;

      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          message: 'User not found.'
        });
      }

      if (login && login !== user.login) {
        if (!isLoginValid(login)) {
          return res.status(400).json({
            message: 'Login must be 3-30 alphanumeric characters.'
          });
        }
        const existing = await User.findOne({ login: login });
        if (existing) {
          return res.status(400).json({
            message: 'Login is already taken.'
          });
        }
        user.login = login;
      }

      if (email && email !== user.email) {
        if (!isEmailValid(email)) {
          return res.status(400).json({
            message: 'Invalid email format.'
          });
        }
        const existing = await User.findOne({ email: email });
        if (existing) {
          return res.status(400).json({
            message: 'Email is already taken.'
          });
        }
        user.email = email;
      }

      if (country !== undefined) {
        const countryCode = String(country).trim().toUpperCase();
        if (!isCountryCodeValid(countryCode)) {
          return res.status(400).json({
            message: 'Invalid country code.'
          });
        }
        user.country = countryCode;
      }

      await user.save();

      res.status(200).json({
        message: 'Profile updated successfully.',
        user: {
          id: user._id,
          login: user.login,
          email: user.email,
          avatarPath: user.avatarPath,
          country: user.country
        }
      });
    } catch (error) {
      console.error('[UserController.updateUser]:', error.message);
      res.status(500).json({
        message: 'Internal server error.'
      });
    }
  }

  async changePassword(req, res) {
    try {
      const { old_password, new_password, password_confirmation } = req.body;

      if (!old_password || !new_password || !password_confirmation) {
        return res.status(400).json({
          message: 'All password fields are required.'
        });
      }

      if (new_password !== password_confirmation) {
        return res.status(400).json({
          message: 'Passwords do not match.'
        });
      }

      if (!isPasswordValid(new_password)) {
        return res.status(400).json({
          message: 'Password must be at least 8 characters long and contain at least one uppercase letter and at least one digit.'
        });
      }

      if (old_password === new_password) {
        return res.status(400).json({
          message: 'New password must be different from the old password.'
        });
      }

      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          message: 'User not found.'
        });
      }

      const isRightPassword = await bcrypt.compare(old_password, user.passwordHash);
      if (!isRightPassword) {
        return res.status(400).json({
          message: 'Incorrect old password.'
        });
      }

      user.passwordHash = await bcrypt.hash(new_password, 10);
      await user.save();

      res.status(200).json({
        message: 'Password changed successfully.'
      });
    } catch (error) {
      console.error('[UserController.changePassword]:', error.message);
      res.status(500).json({
        message: 'Internal server error.'
      });
    }
  }

  async deleteUser(req, res) {
    try {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          message: 'User not found.'
        });
      }

      const userCalendars = await Calendar.find({ owner: req.user.id });
      const calendarsIds = userCalendars.map(c => c._id);

      if (calendarsIds.length > 0) {
        await Event.deleteMany({ calendarId: { $in: calendarsIds } });
      }
      await Calendar.deleteMany({ owner: req.user.id });
      await Calendar.updateMany(
        { 'sharedWith.user': req.user.id },
        { $pull: { sharedWith: { user: req.user.id } } }
      );
      await Token.deleteMany({ userId: req.user.id });
      await user.deleteOne();

      if (user.avatarPath && user.avatarPath !== 'avatars/default.png') {
        const avatarPath = path.join(__dirname, '..', '..', 'uploads', user.avatarPath);
        await deleteFile(avatarPath);
      }

      res.clearCookie('token', { httpOnly: true });
      res.status(200).json({
        message: 'User account and all associated data deleted successfully.'
      });
    } catch (error) {
      console.error('[UserController.deleteUser]:', error.message);
      res.status(500).json({
        message: 'Internal server error.'
      });
    }
  }
}

module.exports = new UserController();