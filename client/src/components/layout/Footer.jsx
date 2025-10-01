const Footer = () => {
  return (
    <footer className="footer footer-center p-10 bg-base-200 text-base-content rounded mt-auto">
      <nav>
        <div className="grid grid-flow-col gap-4">
          <a className="link link-hover">Privacy Policy</a>
          <a className="link link-hover">Terms of Service</a>
        </div>
      </nav>
      <aside>
        <p>
          &copy; {new Date().getFullYear()} CSV Cleaner. All rights reserved.
        </p>
      </aside>
    </footer>
  );
};

export default Footer;
