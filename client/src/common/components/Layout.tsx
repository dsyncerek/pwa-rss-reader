import Col from 'react-bootstrap/Col';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import { Outlet } from 'react-router';
import { Sidebar } from './Sidebar';
import { Toasts } from './Toasts';

export function Layout() {
  return (
    <>
      <Container fluid>
        <Row>
          <Col xl={2} lg={4} className="bg-body-tertiary py-4 sidebar">
            <Sidebar />
          </Col>
          <Col as="main" xl={{ span: 8, offset: 1 }} lg={8} className="py-4 py-lg-5">
            <Outlet />
          </Col>
        </Row>
      </Container>
      <Toasts />
    </>
  );
}
