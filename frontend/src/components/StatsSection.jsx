import { Users, BookOpen, Award, GraduationCap } from "lucide-react";

const stats = [
  {
    icon: <Users size={40} color="#4F46E5" />,
    number: "500+",
    title: "Students",
  },
  {
    icon: <BookOpen size={40} color="#4F46E5" />,
    number: "80+",
    title: "Courses",
  },
  {
    icon: <GraduationCap size={40} color="#4F46E5" />,
    number: "30+",
    title: "Expert Instructors",
  },
  {
    icon: <Award size={40} color="#4F46E5" />,
    number: "95%",
    title: "Success Rate",
  },
];

export default function StatsSection() {
  return (
    <section className="py-5 bg-light">
      <div className="container">
        <div className="row g-4">
          {stats.map((item, index) => (
            <div className="col-md-3" key={index}>
              <div
                className="bg-white text-center p-4 h-100"
                style={{
                  borderRadius: "20px",
                  transition: ".3s",
                  boxShadow: "0 10px 30px rgba(0,0,0,.08)",
                }}
              >
                {item.icon}

                <h2 className="fw-bold mt-3">{item.number}</h2>

                <p className="text-muted mb-0">{item.title}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}