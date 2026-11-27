const content = {
  about: {
    title: "About ShopKart",
    body: "ShopKart is a demo storefront built to showcase a full MERN-stack (MongoDB, Express, React, Node.js) e-commerce and product management application, styled after familiar marketplace UX patterns.",
  },
  careers: {
    title: "Careers at ShopKart",
    body: "This is a demo project — no active job openings. In a production build, this page would list current openings by team and location.",
  },
  press: {
    title: "Press Releases",
    body: "This is a demo project. In a production build, this page would list press coverage and official announcements.",
  },
  sell: {
    title: "Sell on ShopKart",
    body: "Sellers can manage their catalog through the Admin Dashboard — add products, update stock and pricing, and track orders in real time.",
  },
  affiliate: {
    title: "Affiliate Program",
    body: "This is a demo project and does not include a live affiliate program.",
  },
  returns: {
    title: "Returns Centre",
    body: "To start a return, go to Your Orders, select the order, and contact support. This demo does not process real returns or refunds.",
  },
  help: {
    title: "Help Centre",
    body: "Need help with an order, payment, or your account? This is a demo storefront, so live support isn't available, but every feature is fully wired up for you to explore.",
  },
};

const StaticPage = ({ page }) => {
  const data = content[page] || content.help;
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-white shadow-card rounded-md p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">{data.title}</h1>
        <p className="text-gray-600 leading-relaxed">{data.body}</p>
      </div>
    </div>
  );
};

export default StaticPage;
