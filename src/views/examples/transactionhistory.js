import {
  Table,
  Row,
  Button,
  Card,
  CardHeader,
  FormGroup,
  Form,
  Input,
  Container,
  Col,
  Badge,
  Alert,
} from "reactstrap";
import Header from "components/Headers/Header.js";
import React, { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import Rootservice from "components/service/Rootservice";

const TransactionHistory = () => {
  const [message, setMessage] = useState("");
  const [bankAccount, setBankAccount] = useState("SBI Bank");
  const [accountNumber, setAccountNumber] = useState("");
  const [history, setHistory] = useState([]);
  const [balance, setBalance] = useState("");
  const [account, setAccountType] = useState("Saving Account");
  const [isLoading, setIsLoading] = useState(false);

  const handleChangeBankAccount = async (e) => {
    const selectedBankAccount = e.target.value;
    setAccountType(selectedBankAccount);
    setMessage("");
    setHistory([]);

    try {
      const response = await Rootservice.getTransaction({
        bankAccount,
        selectedBankAccount,
      });
      setAccountNumber(response.data.accountNumber);
      setBankAccount(response.data.bankAccount);
      setBalance(response.data.amount);
    } catch (error) {
      setMessage("Account not found. Please create an account first.");
      setAccountNumber("");
      setBalance("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");

    try {
      const res = await Rootservice.getTransactionHistory({
        bankAccount,
        account,
      });
      setHistory(res.data);
      if (res.data.length === 0) {
        toast.info("No transactions found for this account");
      } else {
        toast.success(`Found ${res.data.length} transactions`);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Error fetching transactions");
    } finally {
      setIsLoading(false);
    }
  };

  const downloadPDF = () => {
    const input = document.getElementById("transaction-table");

    html2canvas(input, { scrollY: -window.scrollY, scale: 2 })
      .then((canvas) => {
        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p", "mm", "a4");
        const imgWidth = pdf.internal.pageSize.width;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let position = 10;
        
        // Add title
        pdf.setFontSize(18);
        pdf.text("Transaction History Report", 14, position);
        position += 10;
        
        // Add date
        pdf.setFontSize(10);
        pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, position);
        position += 10;
        
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        pdf.save("transaction-history.pdf");
        toast.success("PDF downloaded successfully!");
      })
      .catch((error) => {
        console.error("Error generating PDF:", error);
        toast.error("Error generating PDF");
      });
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(value);
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getTotalCredit = () => {
    return history
      .filter((t) => t.transactionType === "Credit")
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const getTotalDebit = () => {
    return history
      .filter((t) => t.transactionType === "Debit")
      .reduce((sum, t) => sum + t.amount, 0);
  };

  return (
    <>
      <Header />
      <Container className="mt--7" fluid>
        <Row>
          <Col className="mb-4" xl="12">
            <Card className="bg-secondary shadow">
              <CardHeader className="bg-white border-0">
                <Row className="align-items-center">
                  <Col xs="8">
                    <h3 className="mb-0">
                      <i className="ni ni-bullet-list-67 mr-2"></i>
                      Transaction History
                    </h3>
                  </Col>
                </Row>
              </CardHeader>
              <div className="p-4">
                <Form onSubmit={handleSubmit}>
                  <h6 className="heading-small text-muted mb-4">
                    Select Account to View Transactions
                  </h6>
                  <Row>
                    <Col lg="3">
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
                    <Col lg="3">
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
                    <Col lg="3">
                      <FormGroup>
                        <label className="form-control-label" htmlFor="input-accountNumber">
                          Account Number
                        </label>
                        <Input
                          className="form-control-alternative"
                          id="input-accountNumber"
                          type="text"
                          value={accountNumber || "-"}
                          disabled
                          style={{ backgroundColor: "#f7f7f7" }}
                        />
                      </FormGroup>
                    </Col>
                    <Col lg="3">
                      <FormGroup>
                        <label className="form-control-label" htmlFor="input-balance">
                          Current Balance
                        </label>
                        <Input
                          className="form-control-alternative"
                          id="input-balance"
                          type="text"
                          value={balance ? formatCurrency(balance) : "-"}
                          disabled
                          style={{ backgroundColor: "#f7f7f7", color: "#2dce89" }}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  {message && (
                    <Alert color="warning">
                      <i className="fas fa-exclamation-circle mr-2"></i>
                      {message}
                    </Alert>
                  )}
                  <div className="text-center">
                    <Button
                      color="primary"
                      type="submit"
                      disabled={isLoading || !accountNumber}
                    >
                      {isLoading ? (
                        <>
                          <i className="fas fa-spinner fa-spin mr-2"></i>
                          Loading...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-search mr-2"></i>
                          Fetch Transactions
                        </>
                      )}
                    </Button>
                  </div>
                </Form>
              </div>
            </Card>
          </Col>
        </Row>

        {history.length > 0 && (
          <>
            {/* Summary Cards */}
            <Row className="mb-4">
              <Col lg="4">
                <Card className="shadow border-0">
                  <div className="p-4">
                    <Row className="align-items-center">
                      <Col>
                        <h6 className="text-uppercase text-muted mb-2">
                          Total Credits
                        </h6>
                        <h3 className="text-success mb-0">
                          {formatCurrency(getTotalCredit())}
                        </h3>
                      </Col>
                      <Col className="col-auto">
                        <div className="icon icon-shape bg-success text-white rounded-circle shadow">
                          <i className="fas fa-arrow-down"></i>
                        </div>
                      </Col>
                    </Row>
                  </div>
                </Card>
              </Col>
              <Col lg="4">
                <Card className="shadow border-0">
                  <div className="p-4">
                    <Row className="align-items-center">
                      <Col>
                        <h6 className="text-uppercase text-muted mb-2">
                          Total Debits
                        </h6>
                        <h3 className="text-danger mb-0">
                          {formatCurrency(getTotalDebit())}
                        </h3>
                      </Col>
                      <Col className="col-auto">
                        <div className="icon icon-shape bg-danger text-white rounded-circle shadow">
                          <i className="fas fa-arrow-up"></i>
                        </div>
                      </Col>
                    </Row>
                  </div>
                </Card>
              </Col>
              <Col lg="4">
                <Card className="shadow border-0">
                  <div className="p-4">
                    <Row className="align-items-center">
                      <Col>
                        <h6 className="text-uppercase text-muted mb-2">
                          Net Balance
                        </h6>
                        <h3 className={`mb-0 ${getTotalCredit() - getTotalDebit() >= 0 ? 'text-success' : 'text-danger'}`}>
                          {formatCurrency(getTotalCredit() - getTotalDebit())}
                        </h3>
                      </Col>
                      <Col className="col-auto">
                        <div className="icon icon-shape bg-info text-white rounded-circle shadow">
                          <i className="fas fa-calculator"></i>
                        </div>
                      </Col>
                    </Row>
                  </div>
                </Card>
              </Col>
            </Row>

            {/* Transaction Table */}
            <Row>
              <Col>
                <Card className="shadow">
                  <CardHeader className="border-0">
                    <Row className="align-items-center">
                      <Col xs="8">
                        <h3 className="mb-0">
                          <i className="ni ni-bullet-list-67 mr-2"></i>
                          Transaction Details
                        </h3>
                        <small className="text-muted">
                          {history.length} transaction(s) found
                        </small>
                      </Col>
                      <Col className="text-right" xs="4">
                        <Button
                          className="btn btn-sm btn-success"
                          onClick={downloadPDF}
                        >
                          <i className="fas fa-download mr-2"></i>
                          Download PDF
                        </Button>
                      </Col>
                    </Row>
                  </CardHeader>
                  <Table
                    className="align-items-center table-flush"
                    responsive
                    id="transaction-table"
                  >
                    <thead className="thead-light">
                      <tr>
                        <th scope="col">#</th>
                        <th scope="col">Date</th>
                        <th scope="col">Amount</th>
                        <th scope="col">Description</th>
                        <th scope="col">Category</th>
                        <th scope="col">Bank</th>
                        <th scope="col">Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((transaction, index) => (
                        <tr key={transaction._id}>
                          <td>{index + 1}</td>
                          <td>{formatDate(transaction.date)}</td>
                          <td>
                            <span
                              className={
                                transaction.transactionType === "Credit"
                                  ? "text-success font-weight-bold"
                                  : "text-danger font-weight-bold"
                              }
                            >
                              {transaction.transactionType === "Credit" ? "+" : "-"}
                              {formatCurrency(transaction.amount)}
                            </span>
                          </td>
                          <td>{transaction.description}</td>
                          <td>
                            <Badge
                              color={
                                transaction.category === "Deposit"
                                  ? "success"
                                  : transaction.category === "Withdrawal"
                                  ? "danger"
                                  : "info"
                              }
                            >
                              {transaction.category}
                            </Badge>
                          </td>
                          <td>{transaction.bankAccount}</td>
                          <td>
                            <Badge
                              color={
                                transaction.transactionType === "Credit"
                                  ? "success"
                                  : "danger"
                              }
                              className="p-2"
                            >
                              <i
                                className={`fas ${
                                  transaction.transactionType === "Credit"
                                    ? "fa-arrow-down"
                                    : "fa-arrow-up"
                                } mr-1`}
                              ></i>
                              {transaction.transactionType}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card>
              </Col>
            </Row>
          </>
        )}

        {history.length === 0 && accountNumber && (
          <Row>
            <Col>
              <Card className="shadow">
                <div className="p-5 text-center">
                  <i className="ni ni-bullet-list-67 text-muted" style={{ fontSize: "48px" }}></i>
                  <h4 className="mt-4 text-muted">No Transactions Found</h4>
                  <p className="text-muted">
                    Click &quot;Fetch Transactions&quot; to load your transaction history
                  </p>
                </div>
              </Card>
            </Col>
          </Row>
        )}
      </Container>
    </>
  );
};

export default TransactionHistory;
