import React, { useState } from 'react';
import { useHistory, Link } from 'react-router-dom'; // Changed from useNavigate to useHistory
import { useAuth } from '../contexts/AuthContext';
import {
  Container,
  Row,
  Col,
  Card,
  CardHeader,
  CardBody,
  FormGroup,
  Form,
  Input,
  Button,
  Alert
} from 'reactstrap';
import { CircularProgress } from '@mui/material';
import { LockOutlined } from '@mui/icons-material';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const history = useHistory(); // Changed from useNavigate to useHistory

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setError('');
      setLoading(true);
      await login(username, password);
      console.log('User logged in successfully, redirecting to dashboard...');
      history.push('/admin/dashboard'); // Changed from navigate to history.push
    } catch (error) {
      console.error('Login Error:', error);
      setError('Failed to log in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md="6">
          <Card>
            <CardHeader className="bg-primary text-white text-center">
              <h3>Sign In</h3>
            </CardHeader>
            <CardBody>
              {error && <Alert color="danger">{error}</Alert>}
              <Form onSubmit={handleSubmit}>
                <FormGroup>
                  <label>Username</label>
                  <Input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </FormGroup>
                <FormGroup>
                  <label>Password</label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </FormGroup>
                <Button type="submit" color="primary" block disabled={loading}>
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
                </Button>
                <h1></h1>
              </Form>
              {/* <div className="text-center mt-3">
                <p>
                  Don't have an account? <Link to="/create-account">Create one</Link>
                </p>
              </div> */}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}