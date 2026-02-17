import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { TRootState } from '../store';
import type { ReactElement } from 'react';

interface IProps {
  children: ReactElement;
}

const PrivateRoute = ({ children }: IProps): ReactElement => {
  const token = useSelector((state: TRootState) => state.auth.token);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default PrivateRoute;
