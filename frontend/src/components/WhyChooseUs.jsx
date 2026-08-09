import {
  Laptop,
  Award,
  BookOpen,
} from "lucide-react";

const features = [
  {
    icon: <Laptop size={45} color="#4F46E5" />,
    title: "Learn Anywhere",
    text: "Access your courses anytime from any device.",
  },
  {
    icon: <BookOpen size={45} color="#4F46E5" />,
    title: "Expert Teachers",
    text: "Learn from experienced instructors.",
  },
  {
    icon: <Award size={45} color="#4F46E5" />,
    title: "Certificates",
    text: "Earn certificates after course completion.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-5 bg-light" id="features">

      <div className="container">

        <div className="text-center mb-5">

          <h2 className="fw-bold">
            Why Choose Our LMS?
          </h2>

          <p className="text-muted">
            Everything you need for a successful learning experience.
          </p>

        </div>

        <div className="row g-4">

          {features.map((item, index) => (

            <div className="col-md-4" key={index}>

              <div
                className="bg-white text-center p-4 h-100"
                style={{
                  borderRadius: "20px",
                  boxShadow: "0 10px 30px rgba(0,0,0,.08)",
                }}
              >

                {item.icon}

                <h4 className="fw-bold mt-4">
                  {item.title}
                </h4>

                <p className="text-muted">
                  {item.text}
                </p>

              </div>

            </div>

          ))}

        </div>

      </div>
    </section>
  );
}