import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import { ManageBlogs } from '../blog/components/ManageBlogs';
import { ManageCategories } from '../category/components/ManageCategories';

export function ManageContentPage() {
  return (
    <Row className="g-5">
      <Col xl={4}>
        <ManageCategories />
      </Col>
      <Col xl={8}>
        <ManageBlogs />
      </Col>
    </Row>
  );
}
