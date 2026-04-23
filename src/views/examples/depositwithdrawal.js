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
  Alert,
} from "reactstrap";
import UserHeader from "components/Headers/UserHeader.js";
import React, { useState, useEffect } from "react";
import Rootservice from "components/service/Rootservice";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Depositwithdrawal = () => {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("Deposit");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [bankAccount, setBankAccount] = useState("SBI Bank");
  const [accountNumber, setAccountNumber] = useState("");
  const [balance, setBalance] = useState("");
  const [account, setAccountType] = useState("Saving Account");
  const [isLoading, setIsLoading] = useState(false);

  // Set default date to today
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setDate(today);
  }, []);

  const handleChangeBankAccount = async (e) => {
    const selectedBankAccount = e.target.value;
    setAccountType(selectedBankAccount);
    setMessage("");

    try {
      const response = await Rootservice.getaccountNumber({
        selectedBankAccount,
        bankAccount,
      });
      setAccountNumber(response.data.accountNumber);
      setBankAccount(response.data.bankAccount);
      setBalance(response.data.amount);
    } catch (error) {
      setMessage("Account not found for this user. Please create an account first.");
      setAccountNumber("");
      setBalance("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!accountNumber) {
      setMessage("Please select an account type to load your account details.");
      return;
    }

    const amountNum = parseFloat(amount);

    if (amountNum < 500) {
      setMessage("Minimum transaction amount is 500 Rupees");
      return;
    }

    if (category === "Withdrawal" && amountNum > parseFloat(balance)) {
      setMessage("Insufficient balance for this withdrawal");
      return;
    }

    setIsLoading(true);

    try {
      await Rootservice.deposit({
        amount: amountNum,
        date,
        category,
        description,
        bankAccount,
        account,
        accountNumber,
        transactionType: category === "Deposit" ? "Credit" : "Debit",
      });

      toast.success(
        `${category === "Deposit" ? "Deposit" : "Withdrawal"} successful!`
      );

      // Update balance
      const newBalance =
        category === "Deposit"
          ? parseFloat(balance) + amountNum
          : parseFloat(balance) - amountNum;
      setBalance(newBalance);

      // Reset form
      setAmount("");
      setDescription("");
      setCategory("Deposit");
    } catch (error) {
      setMessage(error.response?.data?.message || "Transaction failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value) => {
    if (!value && value !== 0) return "-";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(value);
  };

  return (
    <div>
      <UserHeader />
      <Container className="mt--7" fluid>
        <Row>
          <Col className="order-xl-2 mb-5 mb-xl-0" xl="4">
            <Card className="shadow">
              <CardHeader className="border-0">
                <h3 className="mb-0">
                  <i className="ni ni-credit-card mr-2"></i>
                  Quick Info
                </h3>
              </CardHeader>
              <CardBody>
                {accountNumber ? (
                  <>
                    <div className="mb-3">
                      <small className="text-muted">Selected Account</small>
                      <h4 className="mb-0">{bankAccount}</h4>
                      <Badge color="info">{account}</Badge>
                    </div>
                    <div className="mb-3">
                      <small className="text-muted">Account Number</small>
                      <h5 className="mb-0">{accountNumber}</h5>
                    </div>
                    <div className="mb-3">
                      <small className="text-muted">Available Balance</small>
                      <h3 className="text-success mb-0">
                        {formatCurrency(balance)}
                      </h3>
                    </div>
                  </>
                ) : (
                  <Alert color="info">
                    <i className="fas fa-info-circle mr-2"></i>
                    Select an account type to view details and make transactions.
                  </Alert>
                )}
                <hr />
                <div className="text-center">
                  <small className="text-muted">
                    <i className="fas fa-shield-alt mr-1"></i>
                    All transactions are secure and encrypted
                  </small>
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
                      <i className="ni ni-money-coins mr-2"></i>
                      Deposit / Withdrawal
                    </h3>
                  </Col>
                  <Col className="text-right" xs="4">
                    <Badge color={category === "Deposit" ? "success" : "danger"} className="p-2">
                      {category === "Deposit" ? "Credit" : "Debit"} Transaction
                    </Badge>
                  </Col>
                </Row>
              </CardHeader>
              <CardBody>
                <Form onSubmit={handleSubmit}>
                  <h6 className="heading-small text-muted mb-4">
                    <i className="ni ni-building mr-2"></i>
                    Select Account
                  </h6>
                  <div className="pl-lg-4">
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label className="form-control-label" htmlFor="input-bankaccount">
                            Bank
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
                          </select>
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label className="form-control-label" htmlFor="input-account">
                            Account Type
                          </label>
                          <select
                            className="form-control"
                            id="input-account"
                            value={account}
                            onChange={handleChangeBankAccount}
                          >
                            <option value="Saving Account">Saving Account</option>
                            <option value="Current Account">Current Account</option>
                          </select>
                        </FormGroup>
                      </Col>
                    </Row>
                    {accountNumber && (
                      <Row>
                        <Col lg="6">
                          <FormGroup>
                            <label className="form-control-label" htmlFor="input-accountNumber">
                              Account Number
                            </label>
                            <Input
                              className="form-control-alternative"
                              id="input-accountNumber"
                              type="text"
                              value={accountNumber}
                              disabled
                              style={{ backgroundColor: "#f7f7f7" }}
                            />
                          </FormGroup>
                        </Col>
                        <Col lg="6">
                          <FormGroup>
                            <label className="form-control-label" htmlFor="input-balance">
                              Current Balance
                            </label>
                            <Input
                              className="form-control-alternative"
                              id="input-balance"
                              type="text"
                              value={formatCurrency(balance)}
                              disabled
                              style={{ backgroundColor: "#f7f7f7", color: "#2dce89" }}
                            />
                          </FormGroup>
                        </Col>
                      </Row>
                    )}
                  </div>
                  <hr className="my-4" />
                  <h6 className="heading-small text-muted mb-4">
                    <i className="ni ni-paper-diploma mr-2"></i>
                    Transaction Details
                  </h6>
                  <div className="pl-lg-4">
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label className="form-control-label" htmlFor="input-category">
                            Transaction Type
                          </label>
                          <select
                            className="form-control"
                            id="input-category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                          >
                            <option value="Deposit">Deposit (Credit)</option>
                            <option value="Withdrawal">Withdrawal (Debit)</option>
                          </select>
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label className="form-control-label" htmlFor="input-amount">
                            Amount (INR) *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-amount"
                            placeholder="Enter amount (min 500)"
                            type="number"
                            min="500"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label className="form-control-label" htmlFor="input-date">
                            Transaction Date *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-date"
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label className="form-control-label" htmlFor="input-description">
                            Description *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-description"
                            placeholder="Enter transaction description"
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                  </div>
                  {message && (
                    <Alert color="danger" className="mx-4">
                      <i className="fas fa-exclamation-triangle mr-2"></i>
                      {message}
                    </Alert>
                  )}
                  <hr className="my-4" />
                  <Row>
                    <Col className="text-center" xs="12">
                      <Button
                        color={category === "Deposit" ? "success" : "warning"}
                        type="submit"
                        disabled={isLoading || !accountNumber}
                        size="lg"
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
                                category === "Deposit" ? "fa-arrow-down" : "fa-arrow-up"
                              } mr-2`}
                            ></i>
                            {category === "Deposit" ? "Deposit Money" : "Withdraw Money"}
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
    </div>
  );
};

export default Depositwithdrawal;
