import {Form,Button} from 'react-bootstrap';

const ReviewForm = ({handleSubmit,revText,labelText,defaultValue,submitting}) => {
  return (

    <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="review-text">
            <Form.Label>{labelText}</Form.Label>
            <Form.Control
                ref={revText}
                as="textarea"
                rows={3}
                defaultValue={defaultValue}
                required
                maxLength={1000}
                aria-describedby="review-help"
                disabled={submitting}
            />
            <Form.Text id="review-help">Reviews can be up to 1,000 characters.</Form.Text>
        </Form.Group>
        <Button variant="outline-info" type="submit" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit review'}
        </Button>
    </Form>   

  )
}

export default ReviewForm
