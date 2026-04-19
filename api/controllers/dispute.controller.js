import Dispute from "../models/dispute.model.js";

// Fetch an existing dispute or initialize a new one
export const getDispute = async (req, res, next) => {
  try {
    let dispute = await Dispute.findOne({ contractTitle: req.params.contractTitle });
    
    // If it doesn't exist, initialize the AI intro message!
    if (!dispute) {
      dispute = new Dispute({
        contractTitle: req.params.contractTitle,
        status: "Open",
        messages: [{
          sender: "AIAgent",
          text: `Hello. I am the Escraze Agentic AI Mediator. I am here to help resolve the dispute regarding the contract: **${req.params.contractTitle}**.\n\nCould the party who initiated this dispute please explain the issue in detail?`,
          timestamp: new Date()
        }]
      });
      await dispute.save();
    }
    
    res.status(200).send(dispute);
  } catch (err) {
    next(err);
  }
};

// Add a new message and update status
export const addMessage = async (req, res, next) => {
  try {
    const { sender, text, newStatus } = req.body;
    
    const updatedDispute = await Dispute.findOneAndUpdate(
      { contractTitle: req.params.contractTitle },
      { 
        $push: { messages: { sender, text, timestamp: new Date() } },
        ...(newStatus && { status: newStatus }) 
      },
      { new: true }
    );

    if (!updatedDispute) {
      return res.status(404).send("Dispute not found!");
    }

    res.status(200).send(updatedDispute);
  } catch (err) {
    next(err);
  }
};
