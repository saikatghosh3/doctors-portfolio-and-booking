import { Monitor, Shield, Heart, Utensils, Wifi } from 'lucide-react';

const services = [
  {
    className: 'md:col-span-2 bg-white border border-gray-200 p-6 sm:p-8 rounded-2xl hover:border-red-600 transition group relative overflow-hidden',
    extra: (
      <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:opacity-10 transition">
        <Monitor className="w-32 h-32 sm:w-40 sm:h-40" />
      </div>
    ),
    icon: <Monitor className="w-10 h-10 sm:w-12 sm:h-12" />,
    title: 'Precision Diagnostics',
    description: 'Utilizing state-of-the-art EKG, Stress Testing, and 3D Imaging to detect the slightest anomalies before they become critical.',
    linkText: 'LEARN MORE',
  },
  {
    className: 'bg-white border border-gray-200 p-6 sm:p-8 rounded-2xl hover:border-red-600 transition group',
    icon: <Shield className="w-10 h-10 sm:w-12 sm:h-12" />,
    title: 'Preventive Care',
    description: 'Comprehensive wellness plans focused on metabolic health and longevity.',
    linkText: 'EXPLORE',
  },
  {
    className: 'bg-gray-900 text-white p-6 sm:p-8 rounded-2xl hover:bg-red-600 transition group flex flex-col justify-between',
    icon: <Heart className="w-10 h-10 sm:w-12 sm:h-12" fill="currentColor" />,
    title: 'Acute Surgery',
    description: 'Complex cardiovascular interventions and minimally invasive heart surgery.',
    linkText: 'BOOK CONSULT',
    dark: true,
  },
  {
    className: 'bg-white border border-gray-200 p-6 sm:p-8 rounded-2xl hover:border-red-600 transition group',
    icon: <Utensils className="w-10 h-10 sm:w-12 sm:h-12" />,
    title: 'Cardiac Nutrition',
    description: 'Scientific nutrition protocols designed to optimize heart-muscle density and function.',
  },
  {
    className: 'md:col-span-2 lg:col-span-3 bg-white border border-gray-200 p-6 sm:p-8 rounded-2xl hover:border-red-600 transition group',
    icon: <Wifi className="w-8 h-8 sm:w-12 sm:h-12 text-blue-600" />,
    title: 'Remote Monitoring Ecosystem',
    description: 'Continuous, 24/7 cardiac data streaming from your wearable to our clinic, enabling immediate intervention if vital signs fluctuate beyond safe parameters.',
    wide: true,
  },
];

function ServiceCard({ service }) {
  const IconWrapper = service.wide ? 'div' : 'div';
  return (
    <div className={service.className}>
      {service.extra}
      {service.wide ? (
        <div className="grid md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2">
            <div className="text-red-600 mb-5">
              {service.icon}
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">{service.title}</h3>
            <p className="text-gray-600 text-sm sm:text-base">{service.description}</p>
          </div>
          <div className="flex justify-start md:justify-end">
            <div className="w-full h-24 sm:h-32 bg-blue-100 rounded-lg flex items-center justify-center">
              {service.icon}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className={`mb-5 ${service.dark ? 'text-white' : 'text-red-600'}`}>
            {service.icon}
          </div>
          <h3 className={`text-xl sm:text-2xl font-bold mb-3 ${service.dark ? 'text-white' : 'text-gray-900'}`}>
            {service.title}
          </h3>
          <p className={`mb-5 text-sm sm:text-base ${service.dark ? 'opacity-90' : 'text-gray-600'}`}>
            {service.description}
          </p>
          {service.linkText && (
            <a href="#" className={`inline-flex items-center font-bold group-hover:gap-2 transition gap-1 text-sm sm:text-base ${service.dark ? 'text-red-600 hover:text-white' : 'text-red-600'}`}>
              {service.linkText} <span>&rarr;</span>
            </a>
          )}
        </>
      )}
    </div>
  );
}

export default function ServicesSection() {
  return (
    <section id="services" className="bg-white py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center mb-12 sm:mb-16">
        <span className="text-red-600 font-bold text-xs sm:text-sm uppercase tracking-wider">Specializations</span>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mt-3">Advanced Cardiac Solutions</h2>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {services.map((svc, idx) => (
          <ServiceCard key={idx} service={svc} />
        ))}
      </div>
    </section>
  );
}
