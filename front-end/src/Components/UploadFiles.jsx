import React, { useState, useEffect, useRef } from 'react'
import axios from 'axios';
//import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
//import "@cyntler/react-doc-viewer/dist/index.css";
import FileViewer from 'react-file-viewer';


const UploadFiles = () => {
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);
  const [filedata, setFiledata] = useState();
  const [viewFile, setViewFile] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);

  const submitHandler = (e) => {
    e.preventDefault();
    //console.log(file);
    const formdata = new FormData();
    formdata.append('file', file);
    axios.post('http://localhost:5000/upload', formdata, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
      .then((res) =>
        //console.log(res.data)
        fetchdata()
      )
      .catch(err => console.log(err));
    setFile(null);
    if(fileRef.current){
      fileRef.current.value="";
    }
  };



  const fetchdata = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/files`);
        setFiledata(res.data);
      } catch (err) {
        console.log(err);
      }
    };
  useEffect(() => {
    fetchdata();
  }, [file]);



  useEffect(() => {
    if (viewFile) {
      const fetchFile = async () => {
        try {
          const res = await axios.get(`http://localhost:5000/view/${viewFile._id}`, {
            responseType: 'blob',
          });
          const url = URL.createObjectURL(res.data);
          setFileUrl(url);
        } catch (err) {
          console.log(err);
        }
      };
      fetchFile();
    } else {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
        setFileUrl(null);
      }
    }
  }, [viewFile]);



  const deleteHandler = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/delete/${id}`);
      setFiledata(filedata.filter(file => file._id !== id));
    } catch (err) {
      console.log(err);
    }
  };



  return (
    <>
      <div className='body'>
        <div className='upload'>
          <h1>Upload Files</h1>
          <form onSubmit={submitHandler} >
            <input className='upload-file' type="file" name='file' ref={fileRef} onChange={(e) => (setFile(e.target.files[0]))} required />
            <button>upload</button>
          </form>

        </div>
        <div className='filedetails'>
          {filedata?.originalname}
          {filedata?.map((file) =>

            <div key={file._id} className='filedetails-card'>
              <h2>File Details</h2>
              <p><strong>File :</strong> {file.originalname}</p>
              {/* <p>{file._id}</p> */}
              <div className='filedetails-buttons'>
                
              <a href={`http://localhost:5000/download/${file._id}`}>Download</a>
              <button className='view' onClick={() => setViewFile(file)}>View</button>
              <button className='delete' onClick={() => { deleteHandler(file._id) }}>Delete</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className='viewfiles'>
      {viewFile && (
        <div className="file">
          <div className='fileheader'>
            
          <h3>File: <span>{viewFile.originalname}</span></h3>
          <button onClick={() => setViewFile(null)}>Close</button>
          </div>

          {viewFile.mimetype.startsWith('image/') && (
            <img src={`http://localhost:5000/view/${viewFile._id}`} alt={viewFile.originalname} style={{ maxWidth: '100%' }} />
          )}
          {viewFile.mimetype === 'application/pdf' && (
            <iframe src={`http://localhost:5000/view/${viewFile._id}`} width="100%" height="600px" title={viewFile.originalname}></iframe>
          )}
          {viewFile.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' && fileUrl && (
            <FileViewer
              fileType="docx"
              filePath={fileUrl}
              errorComponent={() => <p>Error loading file</p>}
            />
          )}
          {viewFile.mimetype === 'text/csv' && fileUrl && (
            <FileViewer
              fileType="csv"
              filePath={fileUrl}
              errorComponent={() => <p>Error loading file</p>}
            />
          )}
          {(viewFile.mimetype === 'application/vnd.ms-excel' || viewFile.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') && fileUrl && (
            <FileViewer
              fileType={viewFile.mimetype === 'application/vnd.ms-excel' ? 'xls' : 'xlsx'}
              filePath={fileUrl}
              errorComponent={() => <p>Error loading file</p>}
            />
          )}
          {viewFile.mimetype === 'application/msword' && fileUrl && (
            <FileViewer
              fileType="doc"
              filePath={fileUrl}
              errorComponent={() => <p>Error loading file</p>}
            />
          )}
          {viewFile.mimetype.startsWith('video/') && (
            <video controls style={{ width: '100%' }}>
              <source src={`http://localhost:5000/view/${viewFile._id}`} type={viewFile.mimetype} />
            </video>
          )}
          {viewFile.mimetype.startsWith('audio/') && (
            <audio controls>
              <source src={`http://localhost:5000/view/${viewFile._id}`} type={viewFile.mimetype} />
            </audio>
          )}
          {!['image/', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/msword', 'video/', 'audio/'].some(type => viewFile.mimetype.startsWith(type) || viewFile.mimetype === type) && (
            <p>This file type cannot be viewed inline. <a href={`http://localhost:5000/view/${viewFile._id}`} target="_blank" rel="noreferrer">Open in new tab</a></p>
          )}
        </div>
      )}
      </div>
    </>
  )

}

export default UploadFiles
