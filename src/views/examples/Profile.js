import {
  Button,
  Card,
  CardHeader,
  CardBody,
  FormGroup,
  Form,
  Input,
  Container,
  Row,
  Col,
  Badge,
} from "reactstrap";
import UserHeader from "components/Headers/UserHeader.js";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Rootservice from "components/service/Rootservice";

const Profile = () => {
  const [username, setUsername] = useState({ username: "", email: "" });
  const [error, setError] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [aboutMe, setAboutMe] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState(null);

  // Decode token helper
  const decodeToken = (token) => {
    try {
      const decoded = JSON.parse(atob(token));
      return decoded.payload;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const loadProfile = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        const payload = decodeToken(token);
        if (payload) {
          setUsername(payload);
          try {
            const res = await Rootservice.getprofile({ email: payload.email });
            const userProfile = res.data;
            setFirstName(userProfile.firstName || "");
            setLastName(userProfile.lastName || "");
            setAddress(userProfile.address || "");
            setCity(userProfile.city || "");
            setCountry(userProfile.country || "");
            setPostalCode(userProfile.postalCode || "");
            setAboutMe(userProfile.aboutMe || "");
          } catch (error) {
            // Use demo data if profile not found
            setFirstName("John");
            setLastName("Doe");
            setAddress("123 Banking Street, Financial District");
            setCity("New York");
            setCountry("USA");
            setPostalCode("10001");
            setAboutMe(
              "Welcome to the Banking System Demo! This is a professional banking dashboard for managing accounts, transactions, and budgets."
            );
          }

          // Get dashboard stats
          try {
            const statsRes = await Rootservice.getDashboardStats();
            setStats(statsRes.data);
          } catch (error) {
            console.error("Error loading stats:", error);
          }
        }
      }
    };

    loadProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = {
      firstName,
      lastName,
      address,
      city,
      country,
      postalCode,
      aboutMe,
      username: username.username,
      email: username.email,
    };

    try {
      await Rootservice.profile(formData);
      setIsEditMode(false);
      toast.success("Profile updated successfully!");
    } catch (error) {
      setError(error.response?.data?.message || "Error updating profile");
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value || 0);
  };

  const selfIntroduction =
    firstName && lastName
      ? `My name is ${firstName} ${lastName}. I currently live in ${city || "N/A"}, ${country || "N/A"} (Postal Code: ${postalCode || "N/A"}). ${aboutMe || ""}`
      : "Complete your profile to see your introduction here.";

  return (
    <>
      <UserHeader />
      <Container className="mt--7" fluid>
        <Row>
          <Col className="order-xl-2 mb-5 mb-xl-0" xl="4">
            <Card className="card-profile shadow">
              <Row className="justify-content-center">
                <Col className="order-lg-2" lg="3">
                  <div className="card-profile-image">
                    <a href="#pablo" onClick={(e) => e.preventDefault()}>
                      <img
                        alt="Profile"
                        className="rounded-circle"
                        src="https://www.seekpng.com/png/detail/966-9665493_my-profile-icon-blank-profile-image-circle.png"
                      />
                    </a>
                  </div>
                </Col>
              </Row>
              <CardHeader className="text-center border-0 pt-8 pt-md-4 pb-0 pb-md-4">
                <div className="d-flex justify-content-between">
                  <Button
                    className="mr-4"
                    color="info"
                    onClick={(e) => e.preventDefault()}
                    size="sm"
                  >
                    <i className="fas fa-link mr-1"></i> Connect
                  </Button>
                  <Button
                    className="float-right"
                    color="default"
                    onClick={(e) => e.preventDefault()}
                    size="sm"
                  >
                    <i className="fas fa-envelope mr-1"></i> Message
                  </Button>
                </div>
              </CardHeader>
              <CardBody className="pt-0 pt-md-4">
                <Row>
                  <div className="col">
                    <div className="card-profile-stats d-flex justify-content-center mt-md-5">
                      <div>
                        <span className="heading">
                          {stats?.accountCount || 2}
                        </span>
                        <span className="description">Accounts</span>
                      </div>
                      <div>
                        <span className="heading">
                          {stats?.transactionCount || 10}
                        </span>
                        <span className="description">Transactions</span>
                      </div>
                      <div>
                        <span className="heading">
                          {formatCurrency(stats?.totalBalance || 200500)}
                        </span>
                        <span className="description">Balance</span>
                      </div>
                    </div>
                  </div>
                </Row>
                <div className="text-center">
                  <h3>
                    {firstName && lastName
                      ? `${firstName} ${lastName}`
                      : username.username || "User"}
                    <span className="font-weight-light">, 35</span>
                  </h3>
                  <div className="h5 font-weight-300">
                    <i className="ni ni-pin-3 mr-2" />
                    {city && country ? `${city}, ${country}` : "Location"}
                  </div>
                  <div className="h5 mt-4">
                    <i className="ni ni-briefcase-24 mr-2" />
                    Banking Customer
                  </div>
                  <div>
                    <Badge color="success" className="mr-2">
                      Verified
                    </Badge>
                    <Badge color="info">Active</Badge>
                  </div>
                  <hr className="my-4" />
                  <p>{selfIntroduction}</p>
                </div>
              </CardBody>
            </Card>
          </Col>
          <Col className="order-xl-1" xl="8">
            <Card className="bg-secondary shadow">
              <CardHeader className="bg-white border-0">
                <Row className="align-items-center">
                  <Col xs="8">
                    <h3 className="mb-0">
                      <i className="ni ni-single-02 mr-2"></i>
                      My Personal Details
                    </h3>
                  </Col>
                  <Col className="text-right" xs="4">
                    <Button
                      color={isEditMode ? "secondary" : "primary"}
                      onClick={() => setIsEditMode(!isEditMode)}
                      size="sm"
                    >
                      <i
                        className={`fas ${isEditMode ? "fa-times" : "fa-edit"} mr-1`}
                      ></i>
                      {isEditMode ? "Cancel" : "Edit Profile"}
                    </Button>
                  </Col>
                </Row>
              </CardHeader>
              <CardBody>
                <Form onSubmit={handleSubmit}>
                  <h6 className="heading-small text-muted mb-4">
                    <i className="ni ni-circle-08 mr-2"></i>
                    User Information
                  </h6>
                  <div className="pl-lg-4">
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-username"
                          >
                            Username
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-username"
                            placeholder="Username"
                            type="text"
                            value={username.username || ""}
                            disabled
                            style={{ cursor: "not-allowed", backgroundColor: "#f7f7f7" }}
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-email"
                          >
                            Email Address
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-email"
                            placeholder="Email"
                            type="email"
                            value={username.email || ""}
                            disabled
                            style={{ cursor: "not-allowed", backgroundColor: "#f7f7f7" }}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-first-name"
                          >
                            First Name
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-first-name"
                            placeholder="First name"
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            disabled={!isEditMode}
                            style={!isEditMode ? { backgroundColor: "#f7f7f7" } : {}}
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-last-name"
                          >
                            Last Name
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-last-name"
                            placeholder="Last name"
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            disabled={!isEditMode}
                            style={!isEditMode ? { backgroundColor: "#f7f7f7" } : {}}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                  </div>
                  <hr className="my-4" />
                  <h6 className="heading-small text-muted mb-4">
                    <i className="ni ni-pin-3 mr-2"></i>
                    Contact Information
                  </h6>
                  <div className="pl-lg-4">
                    <Row>
                      <Col md="12">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-address"
                          >
                            Address
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-address"
                            placeholder="Home Address"
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            disabled={!isEditMode}
                            style={!isEditMode ? { backgroundColor: "#f7f7f7" } : {}}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row>
                      <Col lg="4">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-city"
                          >
                            City
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-city"
                            placeholder="City"
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            disabled={!isEditMode}
                            style={!isEditMode ? { backgroundColor: "#f7f7f7" } : {}}
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-country"
                          >
                            Country
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-country"
                            placeholder="Country"
                            type="text"
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                            disabled={!isEditMode}
                            style={!isEditMode ? { backgroundColor: "#f7f7f7" } : {}}
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-postal-code"
                          >
                            Postal Code
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-postal-code"
                            placeholder="Postal code"
                            type="text"
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                            disabled={!isEditMode}
                            style={!isEditMode ? { backgroundColor: "#f7f7f7" } : {}}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                  </div>
                  <hr className="my-4" />
                  <h6 className="heading-small text-muted mb-4">
                    <i className="ni ni-align-left-2 mr-2"></i>
                    About Me
                  </h6>
                  <div className="pl-lg-4">
                    <FormGroup>
                      <label htmlFor="input-about-me">Bio</label>
                      <Input
                        className="form-control-alternative"
                        id="input-about-me"
                        placeholder="A few words about you..."
                        rows="4"
                        type="textarea"
                        value={aboutMe}
                        onChange={(e) => setAboutMe(e.target.value)}
                        disabled={!isEditMode}
                        style={!isEditMode ? { backgroundColor: "#f7f7f7" } : {}}
                      />
                      {error && (
                        <small className="text-danger">{error}</small>
                      )}
                    </FormGroup>
                  </div>
                  {isEditMode && (
                    <div className="text-center">
                      <Button
                        className="mt-4"
                        color="primary"
                        type="submit"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <i className="fas fa-spinner fa-spin mr-2"></i>
                            Saving...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-save mr-2"></i>
                            Save Changes
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </Form>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Profile;
