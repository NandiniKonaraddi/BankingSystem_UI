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
import React, { useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Rootservice from "components/service/Rootservice";

const CreateAccount = () => {
  const [username, setUsername] = useState({ username: "", email: "" });
  const [error, setError] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Male");
  const [panCardNumber, setPanCardNumber] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [saveButtonText, setSaveButtonText] = useState("Create Account");
  const [account, setAccountType] = useState("Saving Account");
  const [bankAccount, setBankAccount] = useState("SBI Bank");
  const [profiles, setProfiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Decode token to get user info
  const decodeToken = (token) => {
    try {
      const decoded = JSON.parse(atob(token));
      return decoded.payload;
    } catch {
      return null;
    }
  };

  const loadAccounts = useCallback(async (user) => {
    try {
      const res = await Rootservice.getaccount({ username: user });
      setProfiles(res.data);
    } catch (error) {
      console.error("Error loading accounts:", error);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const payload = decodeToken(token);
      if (payload) {
        setUsername(payload);
        loadAccounts(payload.username);
      }
    }
  }, [loadAccounts]);

  const resetForm = () => {
    setFirstName("");
    setLastName("");
    setAddress("");
    setCity("");
    setCountry("");
    setPostalCode("");
    setMobileNumber("");
    setAge("");
    setPanCardNumber("");
    setAccountNumber("");
    setAccountType("Saving Account");
    setBankAccount("SBI Bank");
    setSaveButtonText("Create Account");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = {
      firstName,
      lastName,
      mobileNumber,
      age,
      gender,
      panCardNumber,
      accountNumber,
      account,
      bankAccount,
      address,
      city,
      country,
      postalCode,
      username: username.username,
    };

    try {
      if (saveButtonText === "Create Account") {
        formData.accountNumber = String(
          Math.floor(1000000000 + Math.random() * 9000000000)
        );
        await Rootservice.createaccount(formData);
        toast.success("Account created successfully!");
      } else {
        await Rootservice.getaccountupdate(formData);
        toast.success("Account updated successfully!");
      }
      resetForm();
      loadAccounts(username.username);
    } catch (error) {
      setError(error.response?.data?.message || "Server error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccountClick = async (accNumber) => {
    try {
      const res = await Rootservice.getAccountDetails(accNumber);
      const accountDetails = res.data;
      setFirstName(accountDetails.firstName);
      setLastName(accountDetails.lastName);
      setAddress(accountDetails.address);
      setCity(accountDetails.city);
      setCountry(accountDetails.country);
      setPostalCode(accountDetails.postalCode);
      setMobileNumber(accountDetails.mobileNumber);
      setAge(accountDetails.age);
      setGender(accountDetails.gender);
      setPanCardNumber(accountDetails.panCardNumber);
      setAccountNumber(accountDetails.accountNumber);
      setAccountType(accountDetails.account);
      setBankAccount(accountDetails.bankAccount);
      setSaveButtonText("Update Account");
    } catch (error) {
      toast.error("Error loading account details");
    }
  };

  const handleDeleteAccount = async () => {
    if (!accountNumber) {
      toast.warning("Please select an account to delete");
      return;
    }

    if (
      window.confirm(
        "Are you sure you want to delete this account? This action cannot be undone."
      )
    ) {
      try {
        await Rootservice.deleteAccount(accountNumber);
        toast.success("Account deleted successfully!");
        resetForm();
        loadAccounts(username.username);
      } catch (error) {
        toast.error(error.response?.data?.message || "Error deleting account");
      }
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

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
                <div className="text-center">
                  <h3>
                    Welcome, {username.username || "User"}
                    <span className="font-weight-light"></span>
                  </h3>
                  <div className="h5 mt-2">
                    <i className="ni ni-email-83 mr-2"></i>
                    {username.email || ""}
                  </div>
                  <hr className="my-4" />
                  <h4 style={{ textDecoration: "underline" }}>
                    <i className="ni ni-credit-card mr-2"></i>
                    Your Bank Accounts
                  </h4>
                  <div className="mt-3">
                    {profiles.length > 0 ? (
                      profiles.map((acc, index) => (
                        <div
                          key={index}
                          className="mb-3 p-3 border rounded"
                          style={{
                            cursor: "pointer",
                            transition: "all 0.2s",
                            backgroundColor:
                              accountNumber === acc.accountNumber
                                ? "#f0f8ff"
                                : "transparent",
                          }}
                          onClick={() => handleAccountClick(acc.accountNumber)}
                        >
                          <div className="d-flex justify-content-between align-items-center">
                            <div className="text-left">
                              <strong className="text-primary">
                                {acc.bankAccount}
                              </strong>
                              <br />
                              <small className="text-muted">{acc.account}</small>
                              <br />
                              <small>Acc: {acc.accountNumber}</small>
                            </div>
                            <Badge
                              color={
                                acc.account === "Saving Account"
                                  ? "success"
                                  : "info"
                              }
                            >
                              {formatCurrency(acc.balance || 0)}
                            </Badge>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted">
                        <i className="fas fa-info-circle mr-2"></i>
                        No accounts found. Create one!
                      </p>
                    )}
                  </div>
                  <Button
                    color="success"
                    size="sm"
                    className="mt-3"
                    onClick={resetForm}
                  >
                    <i className="fas fa-plus mr-2"></i>
                    Create New Account
                  </Button>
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
                      {saveButtonText === "Create Account"
                        ? "Create New Account"
                        : "Edit Account Details"}
                    </h3>
                  </Col>
                  <Col className="text-right" xs="4">
                    {saveButtonText === "Update Account" && (
                      <Button
                        color="danger"
                        onClick={handleDeleteAccount}
                        size="sm"
                      >
                        <i className="fas fa-trash mr-1"></i> Delete Account
                      </Button>
                    )}
                  </Col>
                </Row>
              </CardHeader>
              <CardBody>
                <Form onSubmit={handleSubmit}>
                  <h6 className="heading-small text-muted mb-4">
                    <i className="ni ni-building mr-2"></i>
                    Bank Account Information
                  </h6>
                  <div className="pl-lg-4">
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-bankaccount"
                          >
                            Bank Name
                          </label>
                          <select
                            className="form-control"
                            id="input-bankaccount"
                            value={bankAccount}
                            onChange={(e) => setBankAccount(e.target.value)}
                          >
                            <option value="SBI Bank">SBI Bank</option>
                            <option value="HDFC Bank">HDFC Bank</option>
                            <option value="ICICI Bank">ICICI Bank</option>
                            <option value="Axis Bank">Axis Bank</option>
                          </select>
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-account"
                          >
                            Account Type
                          </label>
                          <select
                            className="form-control"
                            id="input-account"
                            value={account}
                            onChange={(e) => setAccountType(e.target.value)}
                          >
                            <option value="Saving Account">Saving Account</option>
                            <option value="Current Account">Current Account</option>
                          </select>
                        </FormGroup>
                      </Col>
                    </Row>
                  </div>
                  <hr className="my-4" />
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
                            value={username.username}
                            disabled
                            style={{ cursor: "not-allowed" }}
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
                            value={username.email}
                            disabled
                            style={{ cursor: "not-allowed" }}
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
                            First Name *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-first-name"
                            placeholder="First name"
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            required
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-last-name"
                          >
                            Last Name *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-last-name"
                            placeholder="Last name"
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            required
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-mobile-number"
                          >
                            Mobile Number *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-mobile-number"
                            placeholder="+1 234 567 8900"
                            type="tel"
                            value={mobileNumber}
                            onChange={(e) => setMobileNumber(e.target.value)}
                            required
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-age"
                          >
                            Age *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-age"
                            placeholder="Age"
                            type="number"
                            min="18"
                            max="100"
                            value={age}
                            onChange={(e) => setAge(e.target.value)}
                            required
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-gender"
                          >
                            Gender
                          </label>
                          <select
                            className="form-control"
                            id="input-gender"
                            value={gender}
                            onChange={(e) => setGender(e.target.value)}
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-pan"
                          >
                            PAN Card Number *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-pan"
                            placeholder="ABCDE1234F"
                            type="text"
                            value={panCardNumber}
                            onChange={(e) =>
                              setPanCardNumber(e.target.value.toUpperCase())
                            }
                            maxLength="10"
                            required
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                  </div>
                  <hr className="my-4" />
                  <h6 className="heading-small text-muted mb-4">
                    <i className="ni ni-pin-3 mr-2"></i>
                    Address Information
                  </h6>
                  <div className="pl-lg-4">
                    <Row>
                      <Col md="12">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-address"
                          >
                            Address *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-address"
                            placeholder="Full Address"
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            required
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
                            City *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-city"
                            placeholder="City"
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            required
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-country"
                          >
                            Country *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-country"
                            placeholder="Country"
                            type="text"
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                            required
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-postal-code"
                          >
                            Postal Code *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-postal-code"
                            placeholder="Postal code"
                            type="text"
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                            required
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    {error && (
                      <div className="text-danger mb-3">
                        <i className="fas fa-exclamation-circle mr-2"></i>
                        {error}
                      </div>
                    )}
                  </div>
                  <hr className="my-4" />
                  <Row>
                    <Col className="text-center" xs="12">
                      <Button
                        className="mr-2"
                        color="secondary"
                        type="button"
                        onClick={resetForm}
                      >
                        <i className="fas fa-times mr-2"></i>
                        Cancel
                      </Button>
                      <Button
                        color="primary"
                        type="submit"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <i className="fas fa-spinner fa-spin mr-2"></i>
                            Processing...
                          </>
                        ) : (
                          <>
                            <i
                              className={`fas ${
                                saveButtonText === "Create Account"
                                  ? "fa-plus"
                                  : "fa-save"
                              } mr-2`}
                            ></i>
                            {saveButtonText}
                          </>
                        )}
                      </Button>
                    </Col>
                  </Row>
                </Form>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default CreateAccount;
