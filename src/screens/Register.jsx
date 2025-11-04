import { StyleSheet, View } from 'react-native';
import React, { useState } from 'react';
import Input from '../components/Input';
import Button from '../components/Button';
import { Dropdown } from 'react-native-element-dropdown';
import api from '../../api';
import Snackbar from 'react-native-snackbar';
import { useNavigation } from '@react-navigation/native';

const Register = () => {
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState(null);
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState('');
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation();

  const selectGender = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
  ];

  const showSnack = (message, color = '#333') => {
    Snackbar.show({
      text: message,
      backgroundColor: color,
      duration: Snackbar.LENGTH_SHORT,
    });
  };

  const handleRegister = async () => {
    if (!firstName || !lastName || !email || !password || !gender) {
      showSnack('Please enter all fields', '#333');
      return;
    }
    setLoading(true);

    const payload = {
      firstName: firstName.trim(),
      middleName: middleName?.trim() || '',
      lastName: lastName.trim(),
      email: email.trim(),
      password,
      gender,
    };

    console.log('Register Payload:', payload);

    try {
      const response = await api.post('User/register', payload);
      console.log('✅ Registration success:', response.data);

      // If backend returns string or object with message
      const successMsg =
        typeof response.data === 'string'
          ? response.data
          : response.data?.message || 'Registration successful 🎉';

      showSnack(successMsg, '#4CAF50');
      // yha navigate ho raha ha success pe
      navigation.navigate('Verify', { email: email.trim() });
    } catch (error) {
      const errData = error.response?.data;

      console.error('❌ Registration failed:', errData || error.message);

      // Backend may send { message: "Email already exists" } or full validation object
      let errorMsg = 'Registration failed. Please try again.';

      if (typeof errData === 'string') {
        errorMsg = errData;
      } else if (errData?.message) {
        errorMsg = errData.message;
      } else if (errData?.errors) {
        // If backend sends validation errors (like Email: ["invalid email"])
        const firstError = Object.values(errData.errors)?.[0]?.[0];
        if (firstError) errorMsg = firstError;
      }

      showSnack(errorMsg, '#f44336');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Row for first & middle name */}
      <View style={styles.row}>
        <View style={{ flex: 1, marginRight: 8 }}>
          <Input
            placeholder="First Name"
            value={firstName}
            onChangeText={setFirstName}
          />
        </View>
        <View style={{ flex: 1, marginLeft: 8 }}>
          <Input
            placeholder="Middle Name (optional)"
            value={middleName}
            onChangeText={setMiddleName}
          />
        </View>
      </View>
      <View style={styles.row}>
        <View style={{ flex: 1, marginRight: 8 }}>
          <Input
            placeholder="Last Name"
            value={lastName}
            onChangeText={setLastName}
            style={styles.inputSpacing}
          />
        </View>
        <View style={{ flex: 1, marginLeft: 8 }}>
          <Dropdown
            style={styles.dropdown}
            data={selectGender}
            labelField="label"
            valueField="value"
            placeholder="Select Gender"
            value={gender}
            onChange={item => setGender(item.value)}
          />
        </View>
      </View>
      <Input
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        style={styles.inputSpacing}
      />

      <Input
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.inputSpacing}
      />
      <Button title="Register" onPress={handleRegister} loading={loading} />
    </View>
  );
};

export default Register;

const styles = StyleSheet.create({
  container: {
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#fff',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  inputSpacing: {
    marginBottom: 15,
  },
  dropdown: {
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fafafa',
    marginBottom: 20,
  },
});
