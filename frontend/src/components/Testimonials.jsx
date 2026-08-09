const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Computer Science Student",
    review:
      "This LMS completely changed the way I study. The courses are well organized and easy to follow.",
  },
  {
    name: "David Wilson",
    role: "Software Developer",
    review:
      "Amazing platform! I learned React and Django much faster with the structured lessons.",
  },
  {
    name: "Emily Brown",
    role: "UI/UX Designer",
    review:
      "The quizzes and assignments kept me motivated. Highly recommended for students.",
  },
];

export default function Testimonials() {
  return (
    <section className="py-5" id="testimonials">

      <div className="container">

        <div className="text-center mb-5">
          <h2 className="fw-bold">
            What Our Students Say
          </h2>

          <p className="text-muted">
            Trusted by hundreds of learners.
          </p>
        </div>

        <div className="row g-4">

          {testimonials.map((item, index) => (

            <div className="col-lg-4" key={index}>

              <div
                className="bg-white p-4 h-100"
                style={{
                  borderRadius: "20px",
                  boxShadow: "0 10px 30px rgba(0,0,0,.08)",
                }}
              >

                <h5 className="fw-bold">{item.name}</h5>

                <small className="text-primary">
                  {item.role}
                </small>

                <p className="text-muted mt-3">
                  "{item.review}"
                </p>

                <div
                  className="text-warning fs-5"
                >
                  ★★★★★
                </div>

              </div>

            </div>

          ))}

        </div>

      </div>

    </section>
  );
}