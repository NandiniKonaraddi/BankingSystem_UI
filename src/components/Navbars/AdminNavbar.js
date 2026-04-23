import { Link, useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownItem,
  UncontrolledDropdown,
  DropdownToggle,
  Form,
  FormGroup,
  InputGroupAddon,
  InputGroupText,
  Input,
  InputGroup,
  Navbar,
  Nav,
  Container,
  Media,
  Badge,
} from "reactstrap";
import React, { useEffect, useState } from "react";

const AdminNavbar = (props) => {
  const navigate = useNavigate();
  const [username, setUsername] = useState({ username: "", email: "" });

  // Decode token helper
  const decodeToken = (token) => {
    try {
      const decoded = JSON.parse(atob(token));
      return decoded.payload;
    } catch {
      return null;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/auth/login");
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const payload = decodeToken(token);
      if (payload) {
        setUsername(payload);
      }
    }
  }, []);

  return (
    <>
      <Navbar className="navbar-top navbar-dark" expand="md" id="navbar-main">
        <Container fluid>
          <Link
            className="h4 mb-0 text-white text-uppercase d-none d-lg-inline-block"
            to="/admin/index"
          >
            {props.brandText}
          </Link>
          <Form className="navbar-search navbar-search-dark form-inline mr-3 d-none d-md-flex ml-lg-auto">
            <FormGroup className="mb-0">
              <InputGroup className="input-group-alternative">
                <InputGroupAddon addonType="prepend">
                  <InputGroupText>
                    <i className="fas fa-search" />
                  </InputGroupText>
                </InputGroupAddon>
                <Input placeholder="Search transactions..." type="text" />
              </InputGroup>
            </FormGroup>
          </Form>

          <Nav className="align-items-center d-none d-md-flex" navbar>
            {/* Notifications */}
            <UncontrolledDropdown nav>
              <DropdownToggle className="nav-link-icon" nav>
                <i className="ni ni-bell-55" />
                <Badge color="danger" className="badge-sm" style={{ position: "absolute", top: "0", right: "0" }}>
                  3
                </Badge>
              </DropdownToggle>
              <DropdownMenu
                className="dropdown-menu-arrow"
                right
                style={{ width: "300px" }}
              >
                <DropdownItem className="noti-title" header tag="div">
                  <h6 className="text-overflow m-0">Notifications</h6>
                </DropdownItem>
                <DropdownItem>
                  <i className="ni ni-money-coins text-success mr-2" />
                  New deposit received - Rs 5,000
                </DropdownItem>
                <DropdownItem>
                  <i className="ni ni-chart-pie-35 text-warning mr-2" />
                  Budget alert: Shopping at 80%
                </DropdownItem>
                <DropdownItem>
                  <i className="ni ni-bell-55 text-info mr-2" />
                  Monthly statement ready
                </DropdownItem>
                <DropdownItem divider />
                <DropdownItem className="text-center text-primary">
                  View all notifications
                </DropdownItem>
              </DropdownMenu>
            </UncontrolledDropdown>

            {/* User Menu */}
            <UncontrolledDropdown nav>
              <DropdownToggle className="pr-0" nav>
                <Media className="align-items-center">
                  <span className="avatar avatar-sm rounded-circle">
                    <img
                      alt="User"
                      src="https://www.seekpng.com/png/detail/966-9665493_my-profile-icon-blank-profile-image-circle.png"
                    />
                  </span>
                  <Media className="ml-2 d-none d-lg-block">
                    <span className="mb-0 text-sm font-weight-bold">
                      {username.username || username.email || "User"}
                    </span>
                  </Media>
                </Media>
              </DropdownToggle>
              <DropdownMenu className="dropdown-menu-arrow" right>
                <DropdownItem className="noti-title" header tag="div">
                  <h6 className="text-overflow m-0">
                    Welcome, {username.username || "User"}!
                  </h6>
                </DropdownItem>
                <DropdownItem to="/admin/index" tag={Link}>
                  <i className="ni ni-tv-2" />
                  <span>Dashboard</span>
                </DropdownItem>
                <DropdownItem to="/admin/user-profile" tag={Link}>
                  <i className="ni ni-single-02" />
                  <span>My Profile</span>
                </DropdownItem>
                <DropdownItem to="/admin/account" tag={Link}>
                  <i className="ni ni-credit-card" />
                  <span>My Accounts</span>
                </DropdownItem>
                <DropdownItem to="/admin/history" tag={Link}>
                  <i className="ni ni-bullet-list-67" />
                  <span>Transaction History</span>
                </DropdownItem>
                <DropdownItem divider />
                <DropdownItem onClick={handleLogout} className="text-danger">
                  <i className="ni ni-user-run text-danger" />
                  <span>Logout</span>
                </DropdownItem>
              </DropdownMenu>
            </UncontrolledDropdown>
          </Nav>
        </Container>
      </Navbar>
    </>
  );
};

export default AdminNavbar;
